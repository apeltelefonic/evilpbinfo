#include <bits/stdc++.h>
using namespace std;

vector<array<long long,3>> wgraph(mt19937&r,int n,int m,bool conn,long long W){set<pair<int,int>>s;vector<array<long long,3>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[i],b=p[r()%i];s.insert({min(a,b),max(a,b)});e.push_back({a,b,(long long)(r()%W)+1});}}
 int tries=0;while((int)e.size()<m&&tries<20*m+100){tries++;int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(s.insert({min(a,b),max(a,b)}).second)e.push_back({a,b,(long long)(r()%W)+1});}
 shuffle(e.begin(),e.end(),r);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*953);
if(t==1){puts("4 5 1 4\n1 2 1\n2 3 2\n3 4 3\n1 4 4\n1 3 5");return 0;}
if(t==2){puts("3 1 2 2\n1 3 5");return 0;}
if(t==3){puts("3 1 1 2\n1 3 5");return 0;}
int n=t<5?10:100000;auto e=wgraph(r,n,t<5?15:t==5?n-1:t==6?60000:200000,t!=6,t<5?20:t==7?3:1000000000);int s=r()%n+1,tt=r()%n+1;
printf("%d %d %d %d\n",n,(int)e.size(),s,tt);for(auto&x:e)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
