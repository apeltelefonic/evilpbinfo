#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*337);
if(t==1){puts("4\n0 1 2 6");return 0;}
int q=100;printf("%d\n",q);
for(int i=0;i<q;i++){long long x;if(t==2)x=i;else if(t==3)x=1000000000000000000LL-i;else if(t<6)x=r()%1000000;else x=r()%1000000000000000001ULL;printf("%lld ",x);}puts("");}
