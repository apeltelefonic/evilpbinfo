#include <bits/stdc++.h>
using namespace std;

vector<array<long long,3>> wgraph(mt19937&r,int n,int m,bool conn,long long W,bool dir){set<pair<int,int>>s;vector<array<long long,3>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[r()%i],b=p[i];s.insert({a,b});e.push_back({a,b,(long long)(r()%W)+1});}}
 int tries=0;while((int)e.size()<m&&tries<20*m+100){tries++;int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(!dir&&a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b,(long long)(r()%W)+1});}
 shuffle(e.begin(),e.end(),r);if(!dir)for(auto&x:e)if(r()%2)swap(x[0],x[1]);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1009);
if(t==1){puts("5 4 2\n1 5\n1 2 3\n2 3 4\n3 4 1\n4 5 2");return 0;}
if(t==2){puts("1 0 1\n1");return 0;}
int n=t<5?10:100000,k=t<5?2:t==5?1:t==6?n:t==7?1000:t==8?10:100;auto e=wgraph(r,n,t<5?15:t==9?80000:200000,t!=9,t<5?10:1000000000,false);
vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);printf("%d %d %d\n",n,(int)e.size(),k);for(int i=0;i<k;i++)printf("%d ",p[i]);puts("");for(auto&x:e)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
