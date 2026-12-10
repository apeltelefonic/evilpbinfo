#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*23);
if(t==1){puts("7\n3 1 4 1 5 9 2");return 0;}
if(t==2){puts("5\n-5 -5 -5 -5 -5");return 0;}
int n=t<5?40:1000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=-1000000000LL+i;else if(t==6)x=1000000000LL-i;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
