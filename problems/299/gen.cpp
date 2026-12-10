#include <bits/stdc++.h>
using namespace std;

vector<array<long long,3>> wgraph(mt19937&r,int n,int m,bool conn,long long W,bool dir){set<pair<int,int>>s;vector<array<long long,3>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=0;i<n;i++)if(p[i]==1){swap(p[i],p[0]);break;}for(int i=1;i<n;i++){int a=p[r()%i],b=p[i];s.insert({a,b});e.push_back({a,b,(long long)(r()%W)+1});}}
 int tries=0;while((int)e.size()<m&&tries<20*m+100){tries++;int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(!dir&&a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b,(long long)(r()%W)+1});}
 shuffle(e.begin(),e.end(),r);if(!dir)for(auto&x:e)if(r()%2)swap(x[0],x[1]);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*983);
if(t==1){puts("4 4\n1 2 1\n1 3 1\n2 4 1\n3 4 1");return 0;}
if(t==2){puts("1 0");return 0;}
if(t==3){puts("3 1\n2 3 5");return 0;}
int n=t<5?10:100000;vector<array<long long,3>>e;
if(t==5||t==6){// lant de diamante: 2^k drumuri minime
 int k=(n-1)/3;n=3*k+1;for(int i=0;i<k;i++){int a=3*i+1;e.push_back({a,a+1,1});e.push_back({a,a+2,1});e.push_back({a+1,a+3,1});e.push_back({a+2,a+3,t==6&&i%7==0?2:1});}}
else e=wgraph(r,n,t<5?25:200000,t!=4,t==7?2:t==8?3:t<5?3:1000000000,true);
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
