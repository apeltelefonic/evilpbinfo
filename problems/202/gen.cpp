#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*367);
if(t==1){puts("2 4 3\n1 1\n1 2\n2 1\n2 2");return 0;}
if(t==2){puts("1 0 0");return 0;}
if(t==3){puts("3 2 5\n1 2\n2 3");return 0;}
int n=t<5?6:50;long long k=t==4?2:t==5?0:t==6?1:(long long)(r()%1000000000000000001ULL);
vector<pair<int,int>>e;for(int i=1;i<=n;i++)for(int j=1;j<=n;j++){int p=t==9?1:t==10?20:4;if(r()%p==0)e.push_back({i,j});}
if(t==8){e.clear();for(int i=1;i<n;i++)e.push_back({i,i+1});e.push_back({n,1});}
printf("%d %d %lld\n",n,(int)e.size(),k);for(auto&p:e)printf("%d %d\n",p.first,p.second);}
