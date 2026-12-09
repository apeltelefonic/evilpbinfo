#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*98+5);
 if(t==1){puts("5 5\n1 2\n2 3\n3 4\n4 2\n5 1");return 0;}
 int n=t==2?1:t<=4?8:t<=6?1000:200000;int m=t==2?1:t<=4?10:t<=6?2000:200000;
 if(t==2){puts("1 1\n1 1");return 0;}
 vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);
 bool acyc=(t%2==0)||t==9; vector<pair<int,int>>e;
 if(t==9){for(int i=0;i+1<n;i++)e.push_back({p[i],p[i+1]});m=n-1;}
 while((int)e.size()<m){int a=r()%n,b=r()%n;if(a==b)continue;if(acyc&&a>b)swap(a,b);e.push_back({p[a],p[b]});}
 if(t==7){e.push_back({p[n-1],p[0]});e.pop_back();for(int i=0;i+1<n;i++){} e.push_back({p[0],p[n-1]});}
 printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d\n",x.first,x.second);}
