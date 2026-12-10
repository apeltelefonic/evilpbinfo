#include <cstdio>
int k;
void bt(int len,int last,long long x){if(len==k){printf("%lld ",x);return;}for(int d=last+1;d<=9;d++)bt(len+1,d,x*10+d);}
int main(){scanf("%d",&k);bt(0,0,0);puts("");}
