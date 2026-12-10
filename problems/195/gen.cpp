#include <bits/stdc++.h>
using namespace std;

bool prim(long long x){if(x<2)return false;for(long long d=2;d*d<=x;d++)if(x%d==0)return false;return true;}
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*317);
if(t==1){puts("5\n2393 29 1 37 4");return 0;}
vector<long long>sp,cur={2,3,5,7};while(!cur.empty()){vector<long long>nx;for(auto x:cur){sp.push_back(x);for(int d:{1,3,7,9})if(prim(x*10+d))nx.push_back(x*10+d);}cur=nx;}
int n=t<4?20:1000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==2)x=i;else if(t==9)x=sp[sp.size()-1-i%10];else if(r()%2)x=sp[r()%sp.size()]*(t==10?1:1)+(r()%4==0?1:0);else x=r()%1000000001;printf("%lld ",x);}puts("");}
