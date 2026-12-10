#include <bits/stdc++.h>
using namespace std;

// graf aleator conex/neconex, fara muchii multiple si bucle
vector<pair<int,int>> rgraph(mt19937&r,int n,int m,bool conn){set<pair<int,int>>s;vector<pair<int,int>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[i],b=p[r()%i];if(a>b)swap(a,b);s.insert({a,b});e.push_back({a,b});}}
 while((int)e.size()<m){int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}
 shuffle(e.begin(),e.end(),r);for(auto&x:e)if(r()%2)swap(x.first,x.second);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*523);
if(t==1){puts("4 4\n1 2\n2 3\n3 4\n4 1");return 0;}
if(t==2){puts("1 0");return 0;}
int n=t<5?10:100000;vector<pair<int,int>>e;
if(t<9&&t!=4){vector<int>side(n+1);for(int i=1;i<=n;i++)side[i]=r()%2;set<pair<int,int>>s;int m=t<5?12:200000;int tries=0;
 while((int)e.size()<m&&tries<5000000){tries++;int a=r()%n+1,b=r()%n+1;if(side[a]==side[b])continue;if(a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}
 if(t==6||t==8){int a,b;do{a=r()%n+1;b=r()%n+1;}while(a==b||side[a]!=side[b]||s.count({min(a,b),max(a,b)}));e.push_back({a,b});}}
else e=rgraph(r,n,t<5?12:t==9?n-1:200000,t==9);
printf("%d %d\n",n,(int)e.size());for(auto&p:e)printf("%d %d\n",p.first,p.second);}
