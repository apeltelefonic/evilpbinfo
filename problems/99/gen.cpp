#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*99+11);
 if(t==1){puts("5 4\n3 1\n5 1\n1 2\n4 2");return 0;}
 int n=t==2?1:t<=4?8:t<=6?1000:100000;int m=t==2?0:t<=4?10:t<=6?3000:200000;
 vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);vector<pair<int,int>>e;
 bool cyc=(t==4||t==8);
 while((int)e.size()<m){int a=r()%n,b=r()%n;if(a==b)continue;if(a>b)swap(a,b);e.push_back({p[a],p[b]});}
 if(cyc&&n>2){int a=r()%n;int b=(a+1+r()%(n-1))%n;int d=(b+1)%n;if(d==a)d=(d+1)%n;e.push_back({p[a],p[b]});e.push_back({p[b],p[d]});e.push_back({p[d],p[a]});}
 if(t==10){e.clear();for(int i=n;i>1;i--)e.push_back({i,i-1});}
 printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d\n",x.first,x.second);}
