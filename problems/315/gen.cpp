#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1091);
if(t==1){puts("5\n1 2 3 4 5\n1 2\n1 3\n3 4\n3 5");return 0;}
if(t==2){puts("1\n7");return 0;}
int n=t<5?12:100000;vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);printf("%d\n",n);
for(int i=0;i<n;i++)printf("%lld ",t==8?1000000000LL:(long long)(r()%(t<5?20:1000000001)));puts("");
vector<pair<int,int>>e;for(int i=1;i<n;i++){int j=t==5?i-1:t==6?0:t==7?max(0,i-1-(int)(r()%3)):(int)(r()%i);e.push_back({p[i],p[j]});}shuffle(e.begin(),e.end(),r);for(auto&x:e)printf("%d %d\n",x.first,x.second);}
