#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*821);
if(t==1){puts("5\n3 1 4 1 5");return 0;}
if(t==2){puts("1\n-5");return 0;}
int n=t<5?20:200000;printf("%d\n",n);
for(int i=0;i<n;i++)printf("%lld ",t==5?(long long)i*5000:t==6?(long long)(n-i):t==7?(long long)(r()%3):(long long)(r()%2000000001)-1000000000);puts("");}
