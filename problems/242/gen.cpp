#include <bits/stdc++.h>
using namespace std;

vector<pair<int,int>> rgraph(mt19937&r,int n,int m,bool conn,bool directed=false){set<pair<int,int>>s;vector<pair<int,int>>e;
 if(conn){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);for(int i=1;i<n;i++){int a=p[i],b=p[r()%i];if(!directed&&a>b)swap(a,b);s.insert({a,b});e.push_back({a,b});}}
 while((int)e.size()<m){int a=r()%n+1,b=r()%n+1;if(a==b)continue;if(!directed&&a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}
 shuffle(e.begin(),e.end(),r);if(!directed)for(auto&x:e)if(r()%2)swap(x.first,x.second);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*599);
if(t==1){puts("7 4\n1 2\n2 3\n4 5\n5 6");return 0;}
if(t==2){puts("4 0");return 0;}
int n=t<5?12:100000;vector<pair<int,int>>e;
if(t==5||t==6){int B=t==5?10:7;for(int s=1;s+B-1<=n;s+=B)for(int i=s;i<s+B-1;i++)e.push_back({i,i+1});shuffle(e.begin(),e.end(),r);}
else e=rgraph(r,n,t<5?7:t==7?n-1:t==8?50000:t==9?90000:200000,t==7);
printf("%d %d\n",n,(int)e.size());for(auto&p:e)printf("%d %d\n",p.first,p.second);}
