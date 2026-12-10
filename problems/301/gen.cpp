#include <bits/stdc++.h>
using namespace std;

vector<array<long long,3>> wgraph(mt19937&r,int n,int m,bool conn,long long W,bool dir){set<pair<int,int>>s;vector<array<long long,3>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[r()%i],b=p[i];s.insert({a,b});e.push_back({a,b,(long long)(r()%W)+1});}}
 int tries=0;while((int)e.size()<m&&tries<20*m+100){tries++;int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(!dir&&a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b,(long long)(r()%W)+1});}
 shuffle(e.begin(),e.end(),r);if(!dir)for(auto&x:e)if(r()%2)swap(x[0],x[1]);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*997);
if(t==1){puts("4 4 1\n1 2 10\n2 4 10\n1 3 1\n3 4 100");return 0;}
if(t==2){puts("1 0 3");return 0;}
if(t==3){puts("3 1 2\n1 2 5");return 0;}
int n=t<5?10:10000,k=t==4?0:t==5?10:t==6?1:t==7?3:(int)(r()%11);auto e=wgraph(r,n,t<5?20:t==8?n-1:50000,true,t<5?50:1000000000,false);
if(t==9||t==10||t==5){e.clear();for(int i=1;i<n;i++)e.push_back({i,i+1,(long long)(r()%1000000000)+1});for(int i=0;i<(t==9?1000:30000);i++){int a=r()%n+1,b=min(n,a+1+(int)(r()%50));if(a!=b)e.push_back({a,b,(long long)(r()%1000000000)+1});}if(t==10)k=5;}
printf("%d %d %d\n",n,(int)e.size(),k);for(auto&x:e)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
