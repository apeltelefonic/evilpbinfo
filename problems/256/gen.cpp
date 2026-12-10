#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*677);
if(t==1){puts("2\n37 1888");return 0;}
int q=t<4?100:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long s;if(t==2)s=i;else if(t==3)s=999;else if(t<6)s=r()%100000;else s=r()%1000000000000000001ULL;printf("%lld ",s);}puts("");}
