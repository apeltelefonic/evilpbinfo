#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*929);
if(t==1){puts("4 4\n1 2\n1 3\n2 4\n3 4");return 0;}
if(t==2){puts("1 0");return 0;}
if(t==3){puts("3 1\n2 3");return 0;}
int n=t<5?10:100000;int m=t<5?15:t==5?2*(n-1)-1:200000;set<pair<int,int>>s;vector<pair<int,int>>e;
if(t==5){for(int i=1;i<n;i++){e.push_back({i,i+1});if(i+2<=n)e.push_back({i,i+2});}}
else{int span=t==6?3:t==7?50:t==8?1000:0;int tries=0;if(t>=6)for(int i=1;i<n;i++){s.insert({i,i+1});e.push_back({i,i+1});}while((int)e.size()<m&&tries<10*m){tries++;int a=r()%n+1,b=span?min(n,a+1+(int)(r()%span)):(int)(r()%n)+1;if(a==b)continue;if(a>b)swap(a,b);if(s.insert({a,b}).second)e.push_back({a,b});}}
// renumerotare: 1 si n raman pe loc
vector<int>p(n+1);iota(p.begin(),p.end(),0);shuffle(p.begin()+2,p.begin()+n,r);shuffle(e.begin(),e.end(),r);
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d\n",p[x.first],p[x.second]);}
